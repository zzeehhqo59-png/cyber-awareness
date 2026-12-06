const questions=[
["มีคนอ้างว่าเป็นตำรวจ แจ้งว่าบัญชีของคุณเกี่ยวข้องกับคดีฟอกเงิน พร้อมส่งภาพหมายจับมาให้ คุณควรทำอย่างไร?",["โอนเงินเพื่อแสดงความบริสุทธิ์","ตรวจสอบกับสถานีตำรวจผ่านช่องทางทางการ","ส่งบัตรประชาชนเพื่อยืนยันตัวตน","โทรกลับตามหมายเลขที่ระบุในภาพหมายจับ"],1,"ต้องตรวจสอบผ่านแหล่งข้อมูลทางการที่ค้นหาด้วยตนเอง ไม่ใช้เบอร์ที่ผู้ติดต่อส่งมา"],
["เว็บไซต์แห่งหนึ่งมี HTTPS และหน้าตาเหมือนเว็บไซต์ธนาคาร สิ่งใดควรตรวจสอบเพิ่มเติม?",["ความสวยงามของเว็บไซต์","ความเร็วในการโหลด","ชื่อโดเมนและความถูกต้องของแหล่งที่มา","จำนวนรูปภาพและโลโก้ธนาคาร"],2,"HTTPS เข้ารหัสการเชื่อมต่อ แต่ไม่ได้รับประกันว่าเว็บไซต์เป็นของจริง"],
["เพื่อนส่ง QR Code รับรางวัลมาให้ทางแชต คุณควรทำสิ่งใดก่อน?",["ตรวจสอบที่มาและปลายทางของลิงก์","สแกนทันทีเพราะเป็นเพื่อนที่รู้จัก","ส่งต่อให้คนอื่นทดลองก่อน","เปิดลิงก์เพราะ QR Code มีความปลอดภัย"],0,"QR Code สามารถนำไปยังเว็บไซต์หลอกลวงได้ แม้ส่งมาจากบัญชีคนรู้จัก"],
["หากเปิดใช้งาน 2FA แล้ว แต่เผลอบอกรหัส OTP ให้มิจฉาชีพ จะเกิดอะไรขึ้น?",["ไม่มีความเสี่ยงเพราะเปิด 2FA แล้ว","ระบบจะเปลี่ยนรหัสผ่านให้อัตโนมัติ","บัญชีจะถูกล็อกทันทีเสมอ","มิจฉาชีพอาจใช้รหัสเพื่อเข้าถึงบัญชีหรือยืนยันธุรกรรม"],3,"การเปิดเผย OTP อาจทำให้มิจฉาชีพผ่านขั้นตอนยืนยันตัวตนได้"],
["หลังติดตั้งแอปจากลิงก์ในแชต พบว่าโทรศัพท์ถูกควบคุมและมีเงินถูกโอนออก ควรทำอย่างไร?",["ลบข้อความสนทนาแล้วรอดูอาการ","ตัดการเชื่อมต่ออินเทอร์เน็ต ใช้เครื่องอื่นติดต่อธนาคารและ AOC 1441","เปลี่ยนรหัสผ่านธนาคารผ่านเครื่องที่ถูกควบคุม","ติดต่อผู้ส่งแอปเพื่อขอเงินคืน"],1,"ลดโอกาสถูกควบคุมเครื่องต่อและรีบประสานระงับธุรกรรม"]];

function setup(){
 const p=PropertiesService.getScriptProperties();
 if(p.getProperty('SHEET_ID')) throw new Error('Already configured');
 const s=SpreadsheetApp.create('Save your life of siber - Results');
 const sh=s.getSheets()[0];sh.setName('Results');sh.appendRow(['เวลา','ชื่อ–นามสกุล','คะแนน','ร้อยละ','ผล','ข้อ 1','ข้อ 2','ข้อ 3','ข้อ 4','ข้อ 5','ID']);sh.setFrozenRows(1);
 const d=s.insertSheet('Dashboard');d.getRange('A1:B7').setValues([['สรุปผล','จำนวน'],['เป้าหมาย',35],['ผู้ส่ง','=COUNTA(Results!K2:K)'],['ผ่าน','=COUNTIF(Results!E2:E,"ผ่าน")'],['ไม่ผ่าน','=COUNTIF(Results!E2:E,"ไม่ผ่าน")'],['ร้อยละผู้ผ่าน','=IFERROR(B4/B3,0)'],['คะแนนเฉลี่ย','=IFERROR(AVERAGE(Results!C2:C),0)']]);d.getRange('B6').setNumberFormat('0.00%');d.getRange('B7').setNumberFormat('0.00');d.autoResizeColumns(1,2);p.setProperty('SHEET_ID',s.getId());Logger.log(s.getUrl());
}
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('Save your life of siber').addMetaTag('viewport','width=device-width, initial-scale=1');}
function getQuestions(){return questions.map(q=>[q[0],q[1]]);}
function submitQuiz(name,answers,id){
 name=String(name||'').trim().replace(/\s+/g,' ');
 if(name.length<2||name.length>100||/^[=+@-]/.test(name)||/[\u0000-\u001f]/.test(name))throw new Error('กรุณากรอกชื่อที่ถูกต้อง');
 if(!Array.isArray(answers)||answers.length!==5||!answers.every(a=>Number.isInteger(a)&&a>=0&&a<4)||! /^[a-zA-Z0-9-]{16,80}$/.test(id))throw new Error('ข้อมูลคำตอบไม่ถูกต้อง');
 const lock=LockService.getScriptLock();lock.waitLock(20000);
 try{
 const sh=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Results');
 const rows=sh.getDataRange().getValues();const prior=rows.slice(1).find(r=>r[10]===id);
 if(prior){if(prior[1]!==name||answers.some((a,i)=>rLetter(a)!==prior[i+5]))throw new Error('รายการนี้ถูกส่งแล้ว');return {score:prior[2],keys:questions.map(q=>q[2]),reasons:questions.map(q=>q[3])};}
 if(rows.slice(1).some(r=>String(r[1]).trim().toLowerCase()===name.toLowerCase()))throw new Error('พบชื่อซ้ำ กรุณาติดต่อผู้จัดอบรม');
 const score=questions.filter((q,i)=>q[2]===answers[i]).length;
 sh.appendRow([new Date(),name,score,score*20,score>=4?'ผ่าน':'ไม่ผ่าน',...answers.map(rLetter),id]);SpreadsheetApp.flush();
 return {score,keys:questions.map(q=>q[2]),reasons:questions.map(q=>q[3])};
 }finally{lock.releaseLock();}
}
function rLetter(a){return ['ก','ข','ค','ง'][a];}
