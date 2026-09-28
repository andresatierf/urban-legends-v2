/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_TransferInputs */

const en_teams_transfer = /** @type {(inputs: Teams_TransferInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Transfer captaincy`)
};

const pt_teams_transfer = /** @type {(inputs: Teams_TransferInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Passar a capitania`)
};

/**
* | output |
* | --- |
* | "Transfer captaincy" |
*
* @param {Teams_TransferInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_transfer = /** @type {((inputs?: Teams_TransferInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_TransferInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_transfer(inputs)
	return en_teams_transfer(inputs)
});
export { teams_transfer as "teams.transfer" }