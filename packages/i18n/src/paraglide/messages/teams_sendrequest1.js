/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Sendrequest1Inputs */

const en_teams_sendrequest1 = /** @type {(inputs: Teams_Sendrequest1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Send request`)
};

const pt_teams_sendrequest1 = /** @type {(inputs: Teams_Sendrequest1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar pedido`)
};

/**
* | output |
* | --- |
* | "Send request" |
*
* @param {Teams_Sendrequest1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_sendrequest1 = /** @type {((inputs?: Teams_Sendrequest1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Sendrequest1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_sendrequest1(inputs)
	return en_teams_sendrequest1(inputs)
});
export { teams_sendrequest1 as "teams.sendRequest" }