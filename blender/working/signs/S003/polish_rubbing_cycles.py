"""TASK-0013F: resample the accepted S003 palm orbit into three smooth cycles.

The input may be the TASK-0013E two-cycle spec or this script's own output.
The latter is returned unchanged, so repeated runs cannot accumulate cycles.
"""

import argparse
import copy
import json
import math
import sys
from pathlib import Path


def args():
    p = argparse.ArgumentParser()
    p.add_argument("--input-spec", required=True)
    p.add_argument("--output-spec", required=True)
    p.add_argument("--report", required=True)
    return p.parse_args()


def harmonic(values, phase):
    """Fit one periodic harmonic to eight accepted orbit samples."""
    mean = sum(values) / 8
    cosine = sum(v * math.cos(2 * math.pi * i / 8) for i, v in enumerate(values)) / 4
    sine = sum(v * math.sin(2 * math.pi * i / 8) for i, v in enumerate(values)) / 4
    theta = 2 * math.pi * phase / 8
    return round(mean + cosine * math.cos(theta) + sine * math.sin(theta), 5)


def main():
    a = args()
    source = Path(a.input_spec)
    spec = json.loads(source.read_text(encoding="utf-8"))
    if spec["identification"]["animation_name"] != "S003_MAIN" or spec["identification"]["fps"] != 30:
        raise RuntimeError("Expected S003_MAIN at 30 FPS")
    rows = spec["key_poses"]
    frames = [p["frame"] for p in rows]
    final_frames = [1, 10, 16] + list(range(20, 57)) + [62, 72]
    if frames == final_frames:
        result = spec
        mode = "already_polished_no_change"
    else:
        baseline = [1, 12, 19] + list(range(24, 57, 2)) + [62, 72]
        if frames != baseline or spec["timing"]["duration_frames"] != 72:
            raise RuntimeError("Requires accepted TASK-0013E 72-frame two-cycle baseline")
        by_frame = {p["frame"]: p for p in rows}
        for side in ("left_hand", "right_hand"):
            for field, bone in (("arm_rotations_degrees", "upperarm01"),
                                ("arm_rotations_degrees", "lowerarm01"),
                                ("wrist_orientation_degrees", None)):
                old = by_frame[24][side][field]
                end = by_frame[40][side][field]
                if bone:
                    old, end = old[bone], end[bone]
                if any(abs(x-y) > 1e-4 for x, y in zip(old, end)):
                    raise RuntimeError("Accepted orbit is not closed at frame 40")
        result = copy.deepcopy(spec)
        prepared = [copy.deepcopy(by_frame[f]) for f in (1, 12, 19)]
        prepared[1]["frame"] = 10
        prepared[2]["frame"] = 16
        orbit = [by_frame[24 + 2 * i] for i in range(8)]
        polished = []
        for frame in range(20, 57):
            cycle, step = divmod(frame - 20, 12)
            phase = step * 8 / 12
            template = orbit[round(phase) % 8]
            row = copy.deepcopy(template)
            row["frame"] = frame
            row["label"] = (f"rub_cycle_{cycle + 1}_sample_{step:02d}"
                            if frame < 56 else "rub_cycle_3_end")
            row["hold_frames"] = 0
            for side in ("left_hand", "right_hand"):
                hand = row[side]
                for bone in ("upperarm01", "lowerarm01"):
                    hand["arm_rotations_degrees"][bone] = [
                        harmonic([p[side]["arm_rotations_degrees"][bone][axis] for p in orbit], phase)
                        for axis in range(3)]
                hand["wrist_orientation_degrees"] = [
                    harmonic([p[side]["wrist_orientation_degrees"][axis] for p in orbit], phase)
                    for axis in range(3)]
                hand["movement_path"]["notes"] = (
                    "TASK-0013F: three 12-frame cycles, periodic first-harmonic fit to the "
                    "owner-accepted TASK-0013E palm orbit; exact 3D path remains technical interpretation.")
            polished.append(row)
        release = copy.deepcopy(by_frame[62])
        recovery = copy.deepcopy(by_frame[72])
        result["key_poses"] = prepared + polished + [release, recovery]
        result["timing"]["meaningful_interval"] = [10, 56]
        mode = "three_cycles_from_accepted_orbit"
    out = Path(a.output_spec)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    report = {
        "artifact": "TASK0013F_cycle_polish_authoring",
        "status": "PASS", "mode": mode, "source_spec": str(source.resolve()),
        "output_spec": str(out.resolve()), "fps": 30,
        "cycle_frames": [[20, 32], [32, 44], [44, 56]],
        "cycle_duration_frames": 12, "rubbing_frames": [20, 56],
        "total_frames": 72, "pose_count": len(result["key_poses"]),
        "method": "Periodic first-harmonic fit to accepted eight-phase arm and wrist angles; handshape, palm facing and NMM are copied from TASK-0013E. Lift 12->10 and hover 19->16; accepted release 62 and rest 72 stay fixed.",
    }
    Path(a.report).parent.mkdir(parents=True, exist_ok=True)
    Path(a.report).write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(report["status"], mode, report["pose_count"])


if __name__ == "__main__":
    main()
