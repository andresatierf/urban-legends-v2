/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Cancelrequest1Inputs */

const en_teams_cancelrequest1 = /** @type {(inputs: Teams_Cancelrequest1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cancel request`)
};

const pt_teams_cancelrequest1 = /** @type {(inputs: Teams_Cancelrequest1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cancelar pedido`)
};

/**
* | output |
* | --- |
* | "Cancel request" |
*
* @param {Teams_Cancelrequest1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_cancelrequest1 = /** @type {((inputs?: Teams_Cancelrequest1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Cancelrequest1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_cancelrequest1(inputs)
	return en_teams_cancelrequest1(inputs)
});
export { teams_cancelrequest1 as "teams.cancelRequest" }