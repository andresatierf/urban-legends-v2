/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, points: NonNullable<unknown> }} Overview_Chartyourteamtotal3Inputs */

const en_overview_chartyourteamtotal3 = /** @type {(inputs: Overview_Chartyourteamtotal3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Your team, ${i?.name}, has ${i?.points}.`)
};

const pt_overview_chartyourteamtotal3 = /** @type {(inputs: Overview_Chartyourteamtotal3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A tua equipa, ${i?.name}, tem ${i?.points}.`)
};

/**
* | output |
* | --- |
* | "Your team, {name}, has {points}." |
*
* @param {Overview_Chartyourteamtotal3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_chartyourteamtotal3 = /** @type {((inputs: Overview_Chartyourteamtotal3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Chartyourteamtotal3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_chartyourteamtotal3(inputs)
	return en_overview_chartyourteamtotal3(inputs)
});
export { overview_chartyourteamtotal3 as "overview.chartYourTeamTotal" }