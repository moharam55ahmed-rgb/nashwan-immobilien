(async () => {
    const res = await fetch('http://127.0.0.1:8000/admin/login');
    const html = await res.text();
    const allInputs = html.match(/<input[^>]*>/g);
    console.log('All inputs:', allInputs);
})();
