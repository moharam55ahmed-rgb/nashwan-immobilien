(async () => {
    const res = await fetch('http://127.0.0.1:8000/admin/login');
    const html = await res.text();
    console.log('Login HTML title:', html.match(/<title>(.*?)<\/title>/)?.[1]);
    const inputs = [...html.matchAll(/<input[^>]*name="([^"]*)"/g)].map(m => m[1]);
    console.log('Inputs found:', inputs);
    const wireModels = [...html.matchAll(/wire:model="([^"]*)"/g)].map(m => m[1]);
    console.log('wire:models found:', wireModels);
})();
