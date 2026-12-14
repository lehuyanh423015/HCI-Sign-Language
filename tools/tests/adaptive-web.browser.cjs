const { chromium } = require(process.env.TASK_PLAYWRIGHT_PATH);
const assert = require('node:assert/strict');
const email = process.env.TASK_TEST_EMAIL;
const password = process.env.TASK_TEST_PASSWORD;
if (!email || !password) throw new Error('Cần TASK_TEST_EMAIL và TASK_TEST_PASSWORD cho tài khoản thử.');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.TASK_BROWSER_PATH,headless:true});
 const context = await browser.newContext({locale:'vi-VN'});
 const page = await context.newPage();
 const base=process.env.TASK_WEB_BASE || 'http://127.0.0.1:5176';
 let current='startup';
 const result=[];
 const step=async(id,fn)=>{ current=id; await fn(); result.push({id,status:'PASS'}); console.log(id+' PASS'); };
 const go=async(path)=>{await page.goto(base+path); await page.waitForLoadState('networkidle');};
 const click=async(name)=>page.getByRole('button',{name,exact:true}).click();
 const choose=async(label)=>page.getByLabel(label,{exact:true}).check();
 const answer=async(label,next)=>{await choose(label); await click('Xác nhận'); if(next) await click(next);};
 const start=async()=>click('Bắt đầu');
 const due=()=>page.locator('section').filter({has:page.getByRole('heading',{name:'Đến hạn hôm nay'})});
 const review=async()=>{await page.getByRole('link',{name:'Xem lịch ôn',exact:true}).click(); await page.getByRole('heading',{name:'Lịch ôn minh họa'}).waitFor();};
 const row=(name)=>due().locator('.listrow').filter({has:page.getByText(name,{exact:true})});
 try {
 current='login';
 await go('/login');
 await page.getByLabel('Email', {exact:true}).fill(email);
 await page.getByLabel('Mật khẩu', {exact:true}).fill(password);
 await click('Đăng nhập');
 await page.locator('.account-menu summary').waitFor();
 await step('TC-W01',async()=>{await go('/demo'); await page.getByLabel('Hồ sơ minh họa').selectOption('demo-a'); await page.getByRole('link',{name:'Bắt đầu mô phỏng',exact:true}).click(); await start(); await choose('Theo chiều dọc'); await click('Xác nhận'); assert.match(await page.getByRole('status').innerText(),/Chưa đúng/); await click('Câu tiếp theo'); await answer('Theo chiều dọc','Xem kết quả'); await review(); assert.equal(await row('Chuyển động ngang').count(),1); assert.equal(await row('Chuyển động dọc').count(),0); assert.equal(await row('Chuyển động ngang').getByRole('link',{name:'Ôn ngay'}).count(),1); });
 await step('TC-W02',async()=>{await row('Chuyển động ngang').getByRole('link',{name:'Ôn ngay'}).click(); await start(); await answer('Theo chiều dọc','Xem kết quả'); await review(); assert.equal(await row('Chuyển động ngang').count(),1); assert.match(await row('Chuyển động ngang').innerText(),/mức ưu tiên 2/);});
 await step('TC-W03',async()=>{await go('/demo'); await page.getByRole('link',{name:'Bắt đầu mô phỏng',exact:true}).click(); await start(); await answer('Theo chiều ngang','Câu tiếp theo'); await answer('Theo chiều ngang','Xem kết quả'); await review(); const rows=await due().locator('.listrow').allInnerTexts(); assert.equal(rows.length,2); assert.match(rows[0],/Chuyển động ngang/); assert.match(rows[1],/Chuyển động dọc/); assert.match(rows[1],/mức ưu tiên 1/);});
 await step('TC-W04',async()=>{await row('Chuyển động ngang').getByRole('link',{name:'Ôn ngay'}).click(); await start(); await answer('Theo chiều ngang','Xem kết quả'); await review(); assert.equal(await row('Chuyển động ngang').count(),1); const history=page.locator('section').filter({has:page.getByRole('heading',{name:'Lịch sử trả lời'})}); assert.match(await history.locator('.listrow').filter({has:page.getByText('Chuyển động ngang',{exact:true})}).innerText(),/Lần gần nhất:\s*Đúng/);});
 await step('TC-W05',async()=>{await row('Chuyển động ngang').getByRole('link',{name:'Ôn ngay'}).click(); await start(); await answer('Theo chiều ngang','Xem kết quả'); await review(); assert.equal(await row('Chuyển động ngang').count(),0); assert.equal(await row('Chuyển động dọc').count(),1); const history=page.locator('section').filter({has:page.getByRole('heading',{name:'Lịch sử trả lời'})}); const text=await history.locator('.listrow').filter({has:page.getByText('Chuyển động ngang',{exact:true})}).innerText(); const tomorrow=new Date(Date.now()+86400000).toLocaleDateString('vi-VN'); assert.ok(text.includes(tomorrow),JSON.stringify({text,tomorrow}));});
 await step('TC-W06',async()=>{await go('/demo'); await page.getByLabel('Hồ sơ minh họa').selectOption('demo-b'); await page.getByRole('link',{name:'Lịch ôn minh họa',exact:true}).click(); await page.getByRole('heading',{name:'Lịch ôn minh họa'}).waitFor(); assert.equal(await page.getByRole('heading',{name:'Bạn chưa có lịch sử học'}).count(),1);});
 await step('TC-W07',async()=>{await go('/demo'); await page.getByRole('link',{name:'Bắt đầu mô phỏng',exact:true}).click(); await start(); await answer('Theo chiều ngang','Câu tiếp theo'); await answer('Theo chiều ngang','Xem kết quả'); await review(); assert.equal(await row('Chuyển động dọc').count(),1); assert.equal(await row('Chuyển động ngang').count(),0); await page.getByLabel('Hồ sơ minh họa').selectOption('demo-a'); await page.reload(); await page.waitForLoadState('networkidle'); assert.equal(await row('Chuyển động dọc').count(),1); const history=page.locator('section').filter({has:page.getByRole('heading',{name:'Lịch sử trả lời'})}); assert.match(await history.innerText(),/Chuyển động ngang/); await page.getByLabel('Hồ sơ minh họa').selectOption('demo-b'); assert.equal(await row('Chuyển động dọc').count(),1); assert.doesNotMatch(await row('Chuyển động dọc').innerText(),/mức ưu tiên 2/);});
 } catch(err){console.error('PAGE '+page.url()+' '+(await page.locator('body').innerText())); console.error(current+' FAIL '+(err.stack||err)); result.push({id:current,status:'FAIL',error:String(err)}); process.exitCode=1;}
 finally{await browser.close(); console.log('RESULTS '+JSON.stringify(result));}
})();
