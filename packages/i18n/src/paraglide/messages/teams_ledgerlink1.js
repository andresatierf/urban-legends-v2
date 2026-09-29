/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Ledgerlink1Inputs */

const en_teams_ledgerlink1 = /** @type {(inputs: Teams_Ledgerlink1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points history`)
};

const pt_teams_ledgerlink1 = /** @type {(inputs: Teams_Ledgerlink1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Histórico de pontos`)
};

/**
* | output |
* | --- |
* | "Points history" |
*
* @param {Teams_Ledgerlink1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_ledgerlink1 = /** @type {((inputs?: Teams_Ledgerlink1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Ledgerlink1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_ledgerlink1(inputs)
	return en_teams_ledgerlink1(inputs)
});
export { teams_ledgerlink1 as "teams.ledgerLink" }