/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ledger_Signinprompt2Inputs */

const en_ledger_signinprompt2 = /** @type {(inputs: Ledger_Signinprompt2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sign in to see this team's points history.`)
};

const pt_ledger_signinprompt2 = /** @type {(inputs: Ledger_Signinprompt2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inicia sessão para ver o histórico de pontos desta equipa.`)
};

/**
* | output |
* | --- |
* | "Sign in to see this team's points history." |
*
* @param {Ledger_Signinprompt2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_signinprompt2 = /** @type {((inputs?: Ledger_Signinprompt2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Signinprompt2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_signinprompt2(inputs)
	return en_ledger_signinprompt2(inputs)
});
export { ledger_signinprompt2 as "ledger.signInPrompt" }