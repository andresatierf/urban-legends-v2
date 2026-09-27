/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Joinpolicyopendescription3Inputs */

const en_teams_joinpolicyopendescription3 = /** @type {(inputs: Teams_Joinpolicyopendescription3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anyone can ask to join, and the Captain accepts or rejects each request.`)
};

const pt_teams_joinpolicyopendescription3 = /** @type {(inputs: Teams_Joinpolicyopendescription3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Qualquer pessoa pode pedir para entrar, e o Capitão aceita ou recusa cada pedido.`)
};

/**
* | output |
* | --- |
* | "Anyone can ask to join, and the Captain accepts or rejects each request." |
*
* @param {Teams_Joinpolicyopendescription3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinpolicyopendescription3 = /** @type {((inputs?: Teams_Joinpolicyopendescription3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinpolicyopendescription3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinpolicyopendescription3(inputs)
	return en_teams_joinpolicyopendescription3(inputs)
});
export { teams_joinpolicyopendescription3 as "teams.joinPolicyOpenDescription" }