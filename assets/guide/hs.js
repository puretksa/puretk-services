/* إرسال نسخة من التسجيل إلى HubSpot CRM (portal 149970596, eu1) — يعمل بجانب Web3Forms */
(function(){
var P='149970596',U='https://api-eu1.hsforms.com/submissions/v3/integration/submit/'+P+'/';
function hutk(){var m=document.cookie.match(/hubspotutk=([^;]+)/);return m?m[1]:undefined}
window.ptHS=function(guid,fields){
  var body={fields:fields.filter(function(x){return x.value!==undefined&&x.value!==''}),
    context:{pageUri:location.href,pageName:document.title}};
  var t=hutk();if(t)body.context.hutk=t;
  try{fetch(U+guid,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){}
};
function sel(f,n,map){var el=f.elements[n];if(!el)return'';var i=el.selectedIndex;return map[i-1]||''}
var g=document.getElementById('gform');
if(g){g.addEventListener('submit',function(e){
  if(e.defaultPrevented)return;
  var ints={'أتمتة الأعمال بالذكاء الاصطناعي':'ai_automation','الإنتاج الإعلاني بالذكاء الاصطناعي':'ai_production','تدريب الفرق':'training','تأسيس مشروع أو MVP':'startup_mvp','المواقف الذكية':'smart_parking'};
  var iv=[].slice.call(g.querySelectorAll('input[name="الاهتمامات"]:checked')).map(function(x){return ints[x.value]}).filter(Boolean).join(';');
  var cm=g.querySelector('input[name="موافقة_الدليل"]'),ck=g.querySelector('input[name="موافقة_التسويق"]');
  ptHS('cff7dda9-5daf-4bb9-9b05-13e7a3b4bc21',[
    {name:'firstname',value:g.elements['الاسم'].value.trim()},
    {name:'email',value:g.elements['email'].value.trim()},
    {name:'phone',value:g.elements['الجوال'].value.trim()},
    {name:'company',value:g.elements['الجهة'].value.trim()},
    {name:'pt_role',value:sel(g,'الدور',['owner','executive','manager','employee','student'])},
    {name:'pt_sector',value:sel(g,'القطاع',['retail','hospitality','real_estate','health','education','professional','tech','government','other'])},
    {name:'pt_company_size',value:sel(g,'حجم الجهة',['1_10','11_50','51_200','200_plus'])},
    {name:'pt_interests',value:iv},
    {name:'pt_consent_material',value:cm&&cm.checked?'true':'false'},
    {name:'pt_consent_marketing',value:ck&&ck.checked?'true':'false'},
    {name:'pt_registration_source',value:g.elements['المصدر'].value},
    {name:'pt_free_materials',value:'guide_5_ai_tasks'}
  ]);
});}
var h=document.getElementById('giftform');
if(h){h.addEventListener('submit',function(e){
  if(e.defaultPrevented)return;
  ptHS('a30e16e4-e575-4d37-95ba-f30d8487a1af',[
    {name:'email',value:h.elements['email'].value.trim()},
    {name:'city',value:(h.elements['المدينة']||{}).value},
    {name:'pt_preferred_channel',value:sel(h,'قناة_التواصل',['whatsapp','email','call'])},
    {name:'pt_main_challenge',value:(h.elements['أكبر_تحد']||{}).value},
    {name:'pt_gift_status',value:'pending'}
  ]);
});}
})();
