// The game's tables (poe2_data/available), each fetched and parsed once for the whole page: every module that asks for
// one gets the same object, so none of them may change what it gets.
const got = {};
export const load = f => got[f] ??= fetch('poe2_data/available/' + f).then(r => r.ok ? r.json() : Promise.reject(new Error(f)));
