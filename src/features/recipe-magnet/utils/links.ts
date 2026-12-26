const address = /(?:https?:\/\/)?((?:[\p{L}\d-]+\.)+\p{L}{2,}(?::\d+)?)\/\S+/iu;

/** Erst mit etwas hinter der Domain ist es ein Rezept-Link und nicht nur die Startseite. */
export const looksLikeRecipeLink = (text: string) => address.test(text);

/** Beim Teilen steckt der Link oft in einem ganzen Satz. */
export const onlyLink = (text: string) => /https?:\/\/\S+/i.exec(text)?.[0] ?? text.trim();

/** „www.topfgucker.example/lasagne?x=1“ wird zu „topfgucker.example“. */
export const siteName = (url: string) => address.exec(url)?.[1].replace(/^www\./i, '') ?? url;
