/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Joinbody1Inputs */

const en_overview_joinbody1 = /** @type {(inputs: Overview_Joinbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration is open: create a Team and become its Captain, or find a Team to join.`)
};

const pt_overview_joinbody1 = /** @type {(inputs: Overview_Joinbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As inscrições estão abertas: cria uma Equipa e torna-te o seu Capitão, ou encontra uma Equipa para entrar.`)
};

/**
* | output |
* | --- |
* | "Registration is open: create a Team and become its Captain, or find a Team to join." |
*
* @param {Overview_Joinbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_joinbody1 = /** @type {((inputs?: Overview_Joinbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Joinbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_joinbody1(inputs)
	return en_overview_joinbody1(inputs)
});
export { overview_joinbody1 as "overview.joinBody" }