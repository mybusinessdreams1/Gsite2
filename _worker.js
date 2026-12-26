// The only dynamic route. Do not log or store visitor information.
export default {
 async fetch(request, env) {
   if(new URL(request.url).pathname !== '/api/prices') return env.ASSETS.fetch(request);
   const country=request.cf?.country;
   const currency=country==='IN'?'INR':/^[A-Z]{2}$/.test(country||'') && country!=='XX'?'USD':null;
   return Response.json({currency},{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }
};
