/* Welapathkada world birth places (staging 2026-12-13)
   Major world cities: [city, country, lat, lonE, IANA time zone].
   Time-zone offset (incl. daylight saving for the birth date) is worked
   out from the IANA zone with Intl — historical DST rules included as
   far as the browser's time-zone database knows them. Very old dates
   (pre-1970) and wartime changes are approximate. */
(function(){
"use strict";
var CITIES=[
["London","United Kingdom",51.5074,-0.1278,"Europe/London"],
["Manchester","United Kingdom",53.4808,-2.2426,"Europe/London"],
["Birmingham","United Kingdom",52.4862,-1.8904,"Europe/London"],
["Edinburgh","United Kingdom",55.9533,-3.1883,"Europe/London"],
["Dublin","Ireland",53.3498,-6.2603,"Europe/Dublin"],
["Paris","France",48.8566,2.3522,"Europe/Paris"],
["Berlin","Germany",52.52,13.405,"Europe/Berlin"],
["Munich","Germany",48.1351,11.582,"Europe/Berlin"],
["Frankfurt","Germany",50.1109,8.6821,"Europe/Berlin"],
["Hamburg","Germany",53.5511,9.9937,"Europe/Berlin"],
["Amsterdam","Netherlands",52.3676,4.9041,"Europe/Amsterdam"],
["Brussels","Belgium",50.8503,4.3517,"Europe/Brussels"],
["Zurich","Switzerland",47.3769,8.5417,"Europe/Zurich"],
["Geneva","Switzerland",46.2044,6.1432,"Europe/Zurich"],
["Vienna","Austria",48.2082,16.3738,"Europe/Vienna"],
["Rome","Italy",41.9028,12.4964,"Europe/Rome"],
["Milan","Italy",45.4642,9.19,"Europe/Rome"],
["Madrid","Spain",40.4168,-3.7038,"Europe/Madrid"],
["Barcelona","Spain",41.3874,2.1686,"Europe/Madrid"],
["Lisbon","Portugal",38.7223,-9.1393,"Europe/Lisbon"],
["Stockholm","Sweden",59.3293,18.0686,"Europe/Stockholm"],
["Oslo","Norway",59.9139,10.7522,"Europe/Oslo"],
["Copenhagen","Denmark",55.6761,12.5683,"Europe/Copenhagen"],
["Helsinki","Finland",60.1699,24.9384,"Europe/Helsinki"],
["Warsaw","Poland",52.2297,21.0122,"Europe/Warsaw"],
["Prague","Czechia",50.0755,14.4378,"Europe/Prague"],
["Budapest","Hungary",47.4979,19.0402,"Europe/Budapest"],
["Athens","Greece",37.9838,23.7275,"Europe/Athens"],
["Istanbul","Türkiye",41.0082,28.9784,"Europe/Istanbul"],
["Moscow","Russia",55.7558,37.6173,"Europe/Moscow"],
["Kyiv","Ukraine",50.4501,30.5234,"Europe/Kyiv"],
["Reykjavik","Iceland",64.1466,-21.9426,"Atlantic/Reykjavik"],
["Dubai","UAE",25.2048,55.2708,"Asia/Dubai"],
["Abu Dhabi","UAE",24.4539,54.3773,"Asia/Dubai"],
["Doha","Qatar",25.2854,51.531,"Asia/Qatar"],
["Riyadh","Saudi Arabia",24.7136,46.6753,"Asia/Riyadh"],
["Jeddah","Saudi Arabia",21.4858,39.1925,"Asia/Riyadh"],
["Kuwait City","Kuwait",29.3759,47.9774,"Asia/Kuwait"],
["Muscat","Oman",23.588,58.3829,"Asia/Muscat"],
["Manama","Bahrain",26.2285,50.586,"Asia/Bahrain"],
["Tel Aviv","Israel",32.0853,34.7818,"Asia/Jerusalem"],
["Beirut","Lebanon",33.8938,35.5016,"Asia/Beirut"],
["Amman","Jordan",31.9454,35.9284,"Asia/Amman"],
["Baghdad","Iraq",33.3152,44.3661,"Asia/Baghdad"],
["Tehran","Iran",35.6892,51.389,"Asia/Tehran"],
["Karachi","Pakistan",24.8608,67.0011,"Asia/Karachi"],
["Lahore","Pakistan",31.5204,74.3587,"Asia/Karachi"],
["Islamabad","Pakistan",33.7294,73.0931,"Asia/Karachi"],
["Dhaka","Bangladesh",23.8103,90.4125,"Asia/Dhaka"],
["Kathmandu","Nepal",27.7103,85.3222,"Asia/Kathmandu"],
["Delhi","India",28.6139,77.209,"Asia/Kolkata"],
["Mumbai","India",19.076,72.8777,"Asia/Kolkata"],
["Chennai","India",13.0827,80.2707,"Asia/Kolkata"],
["Bengaluru","India",12.9716,77.5946,"Asia/Kolkata"],
["Kolkata","India",22.5726,88.3639,"Asia/Kolkata"],
["Hyderabad","India",17.385,78.4867,"Asia/Kolkata"],
["Kochi","India",9.9312,76.2673,"Asia/Kolkata"],
["Malé","Maldives",4.1755,73.5093,"Indian/Maldives"],
["Bangkok","Thailand",13.7563,100.5018,"Asia/Bangkok"],
["Kuala Lumpur","Malaysia",3.139,101.6869,"Asia/Kuala_Lumpur"],
["Singapore","Singapore",1.3521,103.8198,"Asia/Singapore"],
["Jakarta","Indonesia",-6.2088,106.8456,"Asia/Jakarta"],
["Manila","Philippines",14.5995,120.9842,"Asia/Manila"],
["Ho Chi Minh City","Vietnam",10.8231,106.6297,"Asia/Ho_Chi_Minh"],
["Hanoi","Vietnam",21.0278,105.8342,"Asia/Ho_Chi_Minh"],
["Hong Kong","Hong Kong",22.3193,114.1694,"Asia/Hong_Kong"],
["Taipei","Taiwan",25.033,121.5654,"Asia/Taipei"],
["Shanghai","China",31.2304,121.4737,"Asia/Shanghai"],
["Beijing","China",39.9042,116.4074,"Asia/Shanghai"],
["Seoul","South Korea",37.5665,126.978,"Asia/Seoul"],
["Tokyo","Japan",35.6762,139.6503,"Asia/Tokyo"],
["Osaka","Japan",34.6937,135.5023,"Asia/Tokyo"],
["Nagoya","Japan",35.1815,136.9066,"Asia/Tokyo"],
["Sydney","Australia",-33.8688,151.2093,"Australia/Sydney"],
["Melbourne","Australia",-37.8136,144.9631,"Australia/Melbourne"],
["Brisbane","Australia",-27.4698,153.0251,"Australia/Brisbane"],
["Perth","Australia",-31.9505,115.8605,"Australia/Perth"],
["Adelaide","Australia",-34.9285,138.6007,"Australia/Adelaide"],
["Auckland","New Zealand",-36.8485,174.7633,"Pacific/Auckland"],
["Wellington","New Zealand",-41.2865,174.7762,"Pacific/Auckland"],
["New York","United States",40.7128,-74.006,"America/New_York"],
["Los Angeles","United States",34.0522,-118.2437,"America/Los_Angeles"],
["San Francisco","United States",37.7749,-122.4194,"America/Los_Angeles"],
["Chicago","United States",41.8781,-87.6298,"America/Chicago"],
["Houston","United States",29.7604,-95.3698,"America/Chicago"],
["Dallas","United States",32.7767,-96.797,"America/Chicago"],
["Miami","United States",25.7617,-80.1918,"America/New_York"],
["Washington DC","United States",38.9072,-77.0369,"America/New_York"],
["Boston","United States",42.3601,-71.0589,"America/New_York"],
["Atlanta","United States",33.749,-84.388,"America/New_York"],
["Seattle","United States",47.6062,-122.3321,"America/Los_Angeles"],
["Denver","United States",39.7392,-104.9903,"America/Denver"],
["Phoenix","United States",33.4484,-112.074,"America/Phoenix"],
["Honolulu","United States",21.3099,-157.8581,"Pacific/Honolulu"],
["Anchorage","United States",61.2181,-149.9003,"America/Anchorage"],
["Toronto","Canada",43.6532,-79.3832,"America/Toronto"],
["Vancouver","Canada",49.2827,-123.1207,"America/Vancouver"],
["Montreal","Canada",45.5019,-73.5674,"America/Toronto"],
["Calgary","Canada",51.0447,-114.0719,"America/Edmonton"],
["Mexico City","Mexico",19.4326,-99.1332,"America/Mexico_City"],
["São Paulo","Brazil",-23.5505,-46.6333,"America/Sao_Paulo"],
["Rio de Janeiro","Brazil",-22.9068,-43.1729,"America/Sao_Paulo"],
["Buenos Aires","Argentina",-34.6037,-58.3816,"America/Argentina/Buenos_Aires"],
["Santiago","Chile",-33.4489,-70.6693,"America/Santiago"],
["Lima","Peru",-12.0464,-77.0428,"America/Lima"],
["Bogotá","Colombia",4.7109,-74.0721,"America/Bogota"],
["Cairo","Egypt",30.0444,31.2357,"Africa/Cairo"],
["Lagos","Nigeria",6.5244,3.3792,"Africa/Lagos"],
["Nairobi","Kenya",-1.2921,36.8219,"Africa/Nairobi"],
["Johannesburg","South Africa",-26.2041,28.0473,"Africa/Johannesburg"],
["Cape Town","South Africa",-33.9249,18.4241,"Africa/Johannesburg"],
["Casablanca","Morocco",33.5731,-7.5898,"Africa/Casablanca"],
["Accra","Ghana",5.6037,-0.187,"Africa/Accra"],
["Addis Ababa","Ethiopia",8.9806,38.7578,"Africa/Addis_Ababa"],
["Colombo","Sri Lanka",6.9271,79.8612,"Asia/Colombo"]
];
window.WK_WORLD=CITIES;
/* offset in hours east of UTC for a local date/time in an IANA zone */
function wkTzOffsetHours(tz,ds,hour){
  try{
    var p=String(ds).split('-').map(Number);
    var hh=Math.floor(hour||0), mm=Math.round(((hour||0)-hh)*60);
    var guess=Date.UTC(p[0],p[1]-1,p[2],hh,mm);
    var fmt=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
    for(var i=0;i<3;i++){
      var parts={};
      fmt.formatToParts(new Date(guess)).forEach(function(x){parts[x.type]=x.value;});
      var asUTC=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour%24,+parts.minute,+parts.second);
      var off=(asUTC-guess)/3600000;
      var want=Date.UTC(p[0],p[1]-1,p[2],hh,mm)-off*3600000;
      if(Math.abs(want-guess)<1000){guess=want;break;}
      guess=want;
    }
    var parts2={};
    fmt.formatToParts(new Date(guess)).forEach(function(x){parts2[x.type]=x.value;});
    var asUTC2=Date.UTC(+parts2.year,+parts2.month-1,+parts2.day,+parts2.hour%24,+parts2.minute,+parts2.second);
    return (asUTC2-guess)/3600000;
  }catch(e){return null;}
}
window.wkTzOffsetHours=wkTzOffsetHours;
/* entry: hospital [name,code,district,lat,lon,tz?] or place [si,en,lat,lon,tz?].
   No tz (Sri Lanka hospital/home/village) -> existing slTZ history. */
window.wkPlaceOffset=function(entry,ds,hour){
  var tz=null;
  if(entry){
    if(typeof entry[5]==='string')tz=entry[5];
    else if(typeof entry[4]==='string')tz=entry[4];
  }
  if(tz){
    var off=wkTzOffsetHours(tz,ds,hour);
    if(off!==null&&isFinite(off))return off;
  }
  return (typeof slTZ==='function')?slTZ(ds):5.5;
};
window.wkValidTz=function(tz){
  if(!tz||typeof tz!=='string'||tz.length>60)return false;
  try{new Intl.DateTimeFormat('en-US',{timeZone:tz});return true;}catch(e){return false;}
};
/* append world cities to the hospital lists (chart / tools / index) */
if(typeof HOSPITALS!=='undefined'&&Array.isArray(HOSPITALS)&&!HOSPITALS._wkWorld){
  HOSPITALS._wkWorld=1;
  CITIES.forEach(function(c){
    HOSPITALS.push(['🌍 '+c[0]+' — '+c[1],'WORLD','World / ලෝකය',c[2],c[3],c[4]]);
  });
}
})();
