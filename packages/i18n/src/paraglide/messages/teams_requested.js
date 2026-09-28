/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_RequestedInputs */

const en_teams_requested = /** @type {(inputs: Teams_RequestedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Requested`)
};

const pt_teams_requested = /** @type {(inputs: Teams_RequestedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido enviado`)
};

/**
* | output |
* | --- |
* | "Requested" |
*
* @param {Teams_RequestedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requested = /** @type {((inputs?: Teams_RequestedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_RequestedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requested(inputs)
	return en_teams_requested(inputs)
});
export { teams_requested as "teams.requested" }