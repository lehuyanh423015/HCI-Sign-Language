import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LearningProvider } from '../src/app/LearningState';
import { AppRoutes } from '../src/app/AppRoutes';
import { TechnicalViewerPage } from '../src/features/technical/TechnicalViewerPage';
import { TechnicalFacialViewerPage } from '../src/features/technical/TechnicalFacialViewerPage';
import { SignAnimationPreviewPage } from '../src/features/technical/SignAnimationPreviewPage';

function renderRoute(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <LearningProvider profile="demo-a"><AppRoutes /></LearningProvider>
    </MemoryRouter>,
  );
}

function renderViewer(view: React.ReactNode) {
  return renderToStaticMarkup(<MemoryRouter><LearningProvider profile="demo-a">{view}</LearningProvider></MemoryRouter>);
}

describe('application routes', () => {
  it('renders the workspace home with an explicitly technical preview', () => {
    const html = renderRoute('/');
    expect(html).toContain('Không gian học tập');
    expect(html).toContain('Xem bản mẫu 3D');
    expect(html).toContain('Thư viện bài học');
    expect(html).not.toContain('Chưa có GLB');
    expect(html).not.toContain('<h2>S001</h2>');
    expect(html).not.toContain('Mở mô phỏng ôn tập');
  });

  it('keeps account entry points public and protects learner routes', () => {
    expect(renderRoute('/login')).toContain('Đăng nhập');
    expect(renderRoute('/register')).toContain('Tạo tài khoản');
    expect(renderRoute('/quiz?demo=1')).not.toContain('Kiểm tra minh họa');
    expect(renderRoute('/review?demo=1')).not.toContain('Lịch ôn minh họa');
    expect(renderRoute('/lessons')).not.toContain('Thư viện bài học');
    expect(renderRoute('/technical-sign-preview')).not.toContain('preview-build-select');
    expect(renderRoute('/admin')).not.toContain('Quản trị học liệu');
  });

  it('renders the isolated technical viewer warning and controls', () => {
    const html = renderViewer(<TechnicalViewerPage />);
    expect(html).toContain('TECHNICAL TEST - NOT VERIFIED SIGN LANGUAGE');
    expect(html).toContain('Neutral educational avatar prototype');
    expect(html).toContain('Cận cảnh tay phải');
  });

  it('renders the isolated facial viewer warning and actual control surface', () => {
    const html = renderViewer(<TechnicalFacialViewerPage />);
    expect(html).toContain('TECHNICAL FACIAL TEST — NOT VERIFIED SIGN LANGUAGE');
    expect(html).toContain('Facial &amp; non-manual marker foundation');
    expect(html).toContain('Morph Targets');
    expect(html).toContain('Cận cảnh mặt');
    expect(html).toContain('master-avatar-v1-technical-demo.glb');
  });

  it('renders the isolated S001 technical draft without publishing approved lesson content', () => {
    const html = renderViewer(<SignAnimationPreviewPage />);
    expect(html).toContain('<h1>Xin chào</h1>');
    expect(html).not.toContain('Bản mẫu · Chờ xác minh ngôn ngữ');
    expect(html).toContain('Snow v4.2');
    expect(html).toContain('Snow Rig (CC) Blender Foundation');
    expect(html).toContain('NOT YET TESTED');
    expect(html).toContain('S001_MAIN');
    expect(html).toContain('LOCAL STAGING ONLY — educational publication NOT APPROVED');
    expect(html).toContain('s001-snow.glb');
    expect(html).toContain('<strong>Linh</strong><small>Phong cách anime</small>');
  });
});
