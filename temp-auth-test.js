const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

(async () => {
  try {
    const registerRes = await fetch('http://127.0.0.1:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'test123' }),
    });
    const registerBody = await registerRes.json();
    console.log('REGISTER STATUS', registerRes.status);
    console.log('REGISTER BODY', registerBody);

    const loginRes = await fetch('http://127.0.0.1:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'test123' }),
    });
    const loginBody = await loginRes.json();
    console.log('LOGIN STATUS', loginRes.status);
    console.log('LOGIN BODY', loginBody);
  } catch (err) {
    console.error(err);
  }
})();