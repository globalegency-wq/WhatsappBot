const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { 
        headless: true, 
        args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    }
});

client.on('qr', qr => { qrcode.generate(qr, {small: true}); });

client.on('ready', async () => {
    console.log('✅ البوت شغال! جاري جلب البيانات وفحص الاستفسارات...');
    const chats = await client.getChats();
    
    for (const chat of chats) {
        // تجاهل المجموعات والقنوات
        if (chat.isGroup || chat.id.server === 'newsletter') continue;

        try {
            const contact = await chat.getContact();
            
            // 1. جلب الاسم والرقم الصحيح
            const finalName = contact.pushname || contact.name || "عميل واتساب";
            let cleanPhone = contact.number ? contact.number.replace(/\D/g, '') : chat.id.user.replace(/\D/g, ''); 

            // 2. جلب نص آخر رسالة لفحص الاستفسار
            const messages = await chat.fetchMessages({ limit: 1 });
            let lastMessageText = "";
            if (messages.length > 0) {
                lastMessageText = messages[0].body;
            }

            if (cleanPhone.length >= 9) {
                console.log(`📡 مزامنة: ${finalName} | الرسالة: ${lastMessageText.substring(0, 20)}...`);
                await sendToPhp(finalName, cleanPhone, lastMessageText);
            }
        } catch (err) {
            console.error(`❌ خطأ في معالجة محادثة:`, err.message);
        }
    }
    console.log('✅ انتهت عملية المزامنة بنجاح.');
});

// دالة إرسال البيانات إلى السيرفر
async function sendToPhp(name, phone, message) {
    const apiUrl = 'http://localhost/PHPCRM-main/public/api_whatsapp.php';
    const data = new URLSearchParams();
    data.append('name', name);
    data.append('phone', phone);
    data.append('message', message); // إرسال نص الرسالة للفحص في PHP

    try {
        const response = await axios.post(apiUrl, data);
        console.log(`📥 رد السيرفر للرقم (${phone}): ${response.data}`);
    } catch (error) {
        console.error(`🛑 خطأ اتصال بالسيرفر للرقم ${phone}`);
    }
}

client.initialize();



// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: { 
//         headless: true, 
//         args: ['--no-sandbox', '--disable-setuid-sandbox'] 
//     }
// });

// client.on('qr', qr => { qrcode.generate(qr, {small: true}); });

// client.on('ready', async () => {
//     console.log('✅ البوت شغال! جاري جلب الأرقام الصافية والأسماء...');
//     const chats = await client.getChats();
    
//    for (const chat of chats) {
//     if (chat.isGroup || chat.id.server === 'newsletter') continue;

//     try {
//         const contact = await chat.getContact();
        
//         // جلب الاسم
//         const finalName = contact.pushname || contact.name || "عميل واتساب";
        
//         // استخراج رقم الهاتف الفعلي (استخدام contact.number بدلاً من chat.id.user)
//         let cleanPhone = contact.number; 

//         // التأكد من أن الرقم يحتوي على أرقام فقط (للتخلص من أي علامات + أو مسافات)
//         cleanPhone = cleanPhone.replace(/\D/g, ''); 

//         if (cleanPhone.length >= 9) {
//             console.log(`📡 مزامنة رقم صحيح: ${finalName} -> ${cleanPhone}`);
//             await sendToPhp(finalName, cleanPhone);
//         }
//     } catch (err) {
//         console.error(`❌ خطأ في معالجة الرقم:`, err.message);
//     }
// }
//     console.log('✅ انتهت العملية.');
// });

// async function sendToPhp(name, phone) {
//     const apiUrl = 'http://localhost/PHPCRM-main/public/api_whatsapp.php';
//     const data = new URLSearchParams();
//     data.append('name', name);
//     data.append('phone', phone);

//     try {
//         const response = await axios.post(apiUrl, data);
//         // هنا ستعرف إذا كان الرقم موجود مسبقاً أو تم حفظه
//         console.log(`📥 رد السيرفر لـ (${phone}): ${response.data}`);
//     } catch (error) {
//         console.error(`🛑 خطأ اتصال بالسيرفر للرقم ${phone}`);
//     }
// }

// client.initialize();
// 

// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: { headless: true, args: ['--no-sandbox'] }
// });

// client.on('qr', qr => { qrcode.generate(qr, {small: true}); });

// client.on('ready', async () => {
//     console.log('✅ البوت شغال! جاري سحب الرسائل الفائتة الحقيقية فقط...');
//     const chats = await client.getChats();
//     for (const chat of chats) {
//         // فلتر 1: تجاهل المجموعات تماماً
//         if (chat.isGroup) continue;

//         const messages = await chat.fetchMessages({ limit: 1 });
//         if (messages.length > 0) {
//             const msg = messages[0];
//             const contact = await msg.getContact();
//             let phone = chat.id.user; 

//             // فلتر 2: التأكد أن الرقم هو رقم هاتف حقيقي (طوله بين 8 و 15 رقم)
//             if (phone.length >= 9 && phone.length <= 15) {
//                 sendToPhp(contact.pushname || contact.name || 'عميل سابق', phone);
//             }
//         }
//     }
// });

// client.on('message_create', async (msg) => {
//     // تجاهل المجموعات
//     if (msg.from.includes('@g.us') || msg.to.includes('@g.us')) return;

//     const contact = await msg.getContact();
//     let remoteJid = msg.fromMe ? msg.to : msg.from;
//     let phone = remoteJid.split('@')[0];

//     // فلتر الأمان للرسائل الجديدة أيضاً
//     if (phone.length >= 9 && phone.length <= 15 && phone !== client.info.wid.user) {
//         let name = contact.pushname || contact.name || 'عميل';
//         sendToPhp(name, phone);
//     }
// });

// function sendToPhp(name, phone) {
//     const params = new URLSearchParams();
//     params.append('name', name);
//     params.append('phone', phone);
//     // تأكد من تغيير الرابط لاسم مجلدك الصحيح
//     axios.post('http://localhost/PHPCRM-main/public/api_whatsapp.php', params).catch(e => {});
// }

// client.initialize();
// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// // إعداد العميل مع حفظ الجلسة لعدم تكرار مسح الـ QR
// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: {
//         headless: true,
//         args: ['--no-sandbox', '--disable-setuid-sandbox']
//     }
// });

// // إظهار كود الـ QR عند الحاجة
// client.on('qr', qr => {
//     qrcode.generate(qr, { small: true });
//     console.log('▼ امسح الكود التالي لربط الواتساب ▼');
// });

// // 1. عند جاهزية البوت (كود الاستعادة للفحص عند التشغيل)
// client.on('ready', async () => {
//     console.log('✅ البوت جاهز ويراقب كافة التحركات!');
    
//     try {
//         const chats = await client.getChats();
//         const myNumber = client.info.wid.user;

//         console.log('🔍 جاري فحص المحادثات الفائتة...');

//         for (const chat of chats) {
//             // --- الإضافة الأولى (صمام أمان): التأكد من وجود ID صالح للمحادثة ---
//             if (!chat || !chat.id || !chat.id._serialized) continue;

//             try {
//                 const messages = await chat.fetchMessages({ limit: 1 });
//                 if (messages && messages.length > 0) {
//                     const msg = messages[0];
                    
//                     // --- الإضافة الثانية (صمام أمان): التأكد من وجود ID في الرسالة قبل جلب جهة الاتصال ---
//                     if (!msg || !msg.id || !msg.id._serialized) continue;

//                     const contact = await msg.getContact();
//                     let phone = chat.id.user; 
                    
//                     if (phone !== myNumber) {
//                         let rawName = contact.pushname || contact.name || 'عميل سابق';
//                         let cleanName = cleanNameFunction(rawName);
//                         sendToPhp(cleanName, phone);
//                     }
//                 }
//             } catch (err) {
//                 console.log(`⚠️ تخطي محادثة بسبب نقص البيانات`);
//                 continue; // استمرار الفحص حتى لو فشلت محادثة واحدة
//             }
//         }
//         console.log('✨ انتهى فحص المحادثات السابقة.');
//     } catch (globalErr) {
//         console.error('❌ حدث خطأ أثناء فحص المحادثات:', globalErr.message);
//     }
// });

// // 2. معالجة أي رسالة (سواء أرسلتها أنت أو استلمتها)
// client.on('message_create', async (msg) => {
//     // تجاهل رسائل المجموعات
//     if (msg.from.includes('@g.us') || msg.to.includes('@g.us')||msg.author) return;
//         const contact = await msg.getContact();
//         const myNumber=client.info.wid.user;


//         // 1. جلب بيانات جهة الاتصال (الاسم والرقم)
        
//         // 2. تحديد المعرف التقني (JID)
//         let remoteJid = msg.fromMe ? msg.to : msg.from;

//         // 3. تنظيف الرقم ليظهر محلياً (مثل 777123456)
//         let phone = remoteJid.replace(/\D/g,'');
//         if (phone.length>15||phone.length<8||myNumber)return; 
       
//         let rawName=contact.pushname||contact.name||'عميل جديد';
//         let cleanName=cleanNameFunction(rawName);
//         console.log('رقم حقيقي مكتشف${phone}')
//         sendToPhp(cleanName, phone);

// });

// // وظيفة تنظيف الأسماء
// function cleanNameFunction(name) {
//     if (!name || typeof name !== 'string' || name.includes('[notification')) return 'عميل';
//     return name.replace(/[^\u0600-\u06FF\s\w]/g, '').trim() || 'عميل';
// }

// // وظيفة الإرسال لملف PHP
// function sendToPhp(name, phone) {
//     const apiUrl = 'http://localhost/PHPCRM-main/public/api_whatsapp.php'; 
    
//     const params = new URLSearchParams();
//     params.append('name', name);
//     params.append('phone', phone);

//     axios.post(apiUrl, params)
//         .then(res => {
//             // التحقق من الاستجابة بشكل أكثر مرونة
//             console.log(`🚀 تم الحفظ في القاعدة: ${name}`);
//         })
//         .catch(err => {
//             console.error(`❌ خطأ في الاتصال بالسيرفر (XAMPP) للرقم: ${phone}`);
//         });
// }

// client.initialize();
// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// // إعداد العميل مع حفظ الجلسة لعدم تكرار مسح الـ QR
// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: {
//         headless: true,
//         args: ['--no-sandbox', '--disable-setuid-sandbox']
//     }
// });

// // إظهار كود الـ QR عند الحاجة
// client.on('qr', qr => {
//     qrcode.generate(qr, { small: true });
//     console.log('▼ امسح الكود التالي لربط الواتساب ▼');
// });

// // 1. عند جاهزية البوت (كود الاستعادة للفحص عند التشغيل)
// client.on('ready', async () => {
//     console.log('✅ البوت جاهز ويراقب كافة التحركات!');
    
//     const chats = await client.getChats();
//     const myNumber = client.info.wid.user;

//     console.log('🔍 جاري فحص المحادثات الفائتة...');

//     for (const chat of chats) {
//       //  if (chat.isGroup) continue; // تجاهل المجموعات

//         const messages = await chat.fetchMessages({ limit: 1 });
//         if (messages.length > 0) {
//             const msg = messages[0];
//             const contact = await msg.getContact();
            
//             let phone = chat.id.user; // رقم العميل
            
//             if (phone !== myNumber) {
//                 // تنظيف وجلب الاسم
//                 let rawName = contact.pushname || contact.name || 'عميل سابق';
//                 let cleanName = cleanNameFunction(rawName);
                
//                 sendToPhp(cleanName, phone);
//             }
//         }
//     }
//     console.log('✨ انتهى فحص المحادثات السابقة.');
// });

// // 2. معالجة أي رسالة (سواء أرسلتها أنت أو استلمتها)
// client.on('message_create', async (msg) => {
//     // تجاهل المجموعات تماماً
//     if (msg.from.includes('@g.us') || msg.to.includes('@g.us')) return;

//     const contact = await msg.getContact();
//     const myNumber = client.info.wid.user;

//     // تحديد رقم الطرف الآخر (العميل)
//     let remoteJid = msg.fromMe ? msg.to : msg.from;
//     let phone = remoteJid.split('@')[0];

//     // تجاهل رقمك الشخصي
//     if (phone === myNumber) return;

//     // تنظيف الاسم وجلبه
//     let rawName = contact.pushname || contact.name || 'عميل جديد';
//     let cleanName = cleanNameFunction(rawName);

//     console.log(`📡 نشاط محادثة: ${cleanName} (${phone})`);
//     sendToPhp(cleanName, phone);
// });

// // وظيفة تنظيف الأسماء من الرموز الغريبة و [notification]
// function cleanNameFunction(name) {
//     if (!name || name.includes('[notification')) return 'عميل';
//     // إبقاء الحروف العربية والإنجليزية والأرقام فقط وحذف الرموز التعبيرية المعقدة
//     return name.replace(/[^\u0600-\u06FF\s\w]/g, '').trim() || 'عميل';
// }

// // وظيفة الإرسال لملف PHP
// function sendToPhp(name, phone) {
//     const apiUrl = 'http://localhost/your_project/save.php'; // تأكد من تعديل المسار لاسم مجلدك
    
//     const params = new URLSearchParams();
//     params.append('name', name);
//     params.append('phone', phone);

//     axios.post(apiUrl, params)
//         .then(res => {
//             if (res.data.includes('✅')) {
//                 console.log(`🚀 تم الحفظ في القاعدة: ${name}`);
//             }
//         })
//         .catch(err => {
//             console.error(`❌ خطأ في الاتصال بالسيرفر: تأكد من تشغيل XAMPP`);
//         });
// }

// client.initialize();

// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: { headless: true, args: ['--no-sandbox'] }
// });

// client.on('qr', qr => {
//     qrcode.generate(qr, { small: true });
// });

// client.on('ready', async () => {
//     console.log('✅ تم الاتصال! جاري تنظيف واستعادة البيانات الفائتة...');

//     const chats = await client.getChats();
//     const myNumber = client.info.wid.user; // الحصول على رقمك لتجاهله

//     for (const chat of chats) {
//         // تجاهل المجموعات، نريد الدردشات الفردية فقط
//         if (chat.isGroup) continue;

//         const messages = await chat.fetchMessages({ limit: 20 });

//         for (const msg of messages) {
//             const contact = await msg.getContact();
//             const phone = contact.number;

//             // شرط الأمان: 
//             // 1. لا يحفظ رقمك أنت
//             // 2. يحفظ فقط الرسائل التي جاءت "من" العميل (msg.fromMe === false)
//             if (phone !== myNumber && !msg.fromMe) {
//                 sendToPhp(contact.pushname || 'عميل سابق', phone);
//             }
//         }
//     }
//     console.log('✨ اكتملت عملية الفحص والتنظيف.');
// });

// // استقبال الرسائل الجديدة المباشرة
// client.on('message', async msg => {
//     if (msg.from.includes('@g.us') ||msg.to.includes('@g.us'))return; 
//     // تجاهل رسائل المجموعات

//     const contact = await msg.getContact();
//     let remoteJid=msg.fromMe?msg.to:msg.from;
//     let phone = contact.number || msg.from.split('@')[0];
//     let name = contact.pushname || 'عميل جديد';
//     const myNumber=client.info.wid.user;
//     if(phone===myNumber) return;
//     console.log('معالجة محادثة:${name}(${phone}');
//     sendToPhp(name, phone);
// });

// // وظيفة الإرسال للـ PHP لمنع تكرار الكود
// function sendToPhp(name, phone) {
//     const params = new URLSearchParams();
//     params.append('name', name);
//     params.append('phone', phone);

//     axios.post('http://localhost/your_project/save.php', params)
//         .then(res => console.log(`🚀 تم الحفظ: ${name} (${phone})`))
//         .catch(err => console.log(`❌ خطأ في الاتصال بالـ PHP`));
// }

// client.initialize();

// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
// const axios = require('axios');

// // إعداد العميل مع خاصية حفظ الجلسة لعدم المسح كل مرة
// const client = new Client({
//     authStrategy: new LocalAuth(),
//     puppeteer: {
//         headless: true,
//         args: ['--no-sandbox']
//     }
//     //  , '--disable-setuid-sandbox'
// });

// // 1. توليد كود الـ QR للمسح
// client.on('qr', qr => {
//     console.log('--- امسح الكود التالي عبر واتساب هاتفك ---');
//     qrcode.generate(qr, { small: true });
// });

// // 2. التأكد من نجاح الاتصال
// client.on('ready', async () => {
//     console.log('✅ تم الاتصال! جاري فحص الرسائل الفائتة...');
//     const chats = await client.getChats();
//     const myNumber = client.info.wid.user;
//     for (const chat of chats) {
//         const messages = await chat.fetchMessages({ limit: 20 });
//         for (const msg of messages) {
//             const contact = await msg.getContact();
//             // const name = contact.pushname || 'عميل قديم';
//             const phone = contact.number;
//             if (phone !== myNumber && !msg.fromMe) {
//                 sendToPhp(contact.pushname || 'عميل سابق', phone);
//             }

//             // const params = new URLSearchParams();
//             // params.append('name', name);
//             // params.append('phone', phone);
//             // axios.post('http://localhost/PHPCRM-main/public/api_whatsapp.php', params).
//             //     then(() => console.log('استعادة بيانات${name}'))
//             //     .catch(err => { });
//         }
//     }
//     console.log('انتهت عملية الفحص والاستعادة');
// });

// // 3. استقبال الرسائل وإرسال البيانات لنظامك
// client.on('message', async msg => {
//     if(msg.from.includes('@gc.us'))ret
// //     // جلب بيانات جهة الاتصال
// //     const contact = await msg.getContact();
// //     const name = contact.pushname || 'عميل غير مسجل';
// //     const phone = contact.number;

// //     console.log(`📩 رسالة جديدة من: ${name} (${phone})`);

// //     // إرسال البيانات لصفحة PHP الخاصة بك
// //     // استبدل الرابط أدناه برابط صفحة save.php في جهازك
// //     const apiUrl = 'http://localhost/PHPCRM-main/public/api_whatsapp.php';

// //     const data = new URLSearchParams();
// //     data.append('name', name);
// //     data.append('phone', phone);

// //     axios.post(apiUrl, data)
// //         .then(response => {
// //             console.log('🚀 تم إرسال البيانات للنظام بنجاح:', response.data);
// //         })
// //         .catch(error => {
// //             console.error('❌ خطأ في الإرسال لصفحة PHP:', error.message);
// //         });
// // });

// client.initialize();

