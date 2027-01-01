// Checks, step by step, whether this browser can start protected sound. Plays nothing and asks no music service.
window.SoundTest = async function () {
  const wait = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]).catch(e => { throw new Error(what + ': ' + (e.name && e.name !== 'Error' ? e.name + ' ' : '') + e.message); });
  if (!navigator.requestMediaKeySystemAccess) return 'protected sound is missing in this browser';
  let session;
  try {
    const conf = [{ initDataTypes: ['cenc'], audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"', robustness: 'SW_SECURE_CRYPTO' }] }];
    const access = await wait(navigator.requestMediaKeySystemAccess('com.widevine.alpha', conf), 10000, 'step 1, permission');
    const keys = await wait(access.createMediaKeys(), 15000, 'step 2, start');
    session = keys.createSession();
    // A made-up song ID in the standard wrapper, enough to make the system write a request
    const id = [0xed, 0xef, 0x8b, 0xa9, 0x79, 0xd6, 0x4a, 0xce, 0xa3, 0xc8, 0x27, 0xdc, 0xd5, 0x1d, 0x21, 0xed];
    const box = new Uint8Array([0, 0, 0, 50, 0x70, 0x73, 0x73, 0x68, 0, 0, 0, 0].concat(id, [0, 0, 0, 18, 0x12, 0x10], Array.from({ length: 16 }, (_, i) => i + 1)));
    const answer = new Promise(done => session.addEventListener('message', e => done(e.messageType + ', ' + e.message.byteLength + ' bytes')));
    await wait(session.generateRequest('cenc', box), 15000, 'step 3, certificate');
    return 'works (' + await wait(answer, 15000, 'step 4, request') + ')';
  } catch (e) { return 'fails at ' + e.message; } finally { if (session) session.close().catch(() => {}); }
};
