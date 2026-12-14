/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Overview_Chartyourteam2Inputs */

const en_overview_chartyourteam2 = /** @type {(inputs: Overview_Chartyourteam2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} (your team)`)
};

const pt_overview_chartyourteam2 = /** @type {(inputs: Overview_Chartyourteam2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} (a tua equipa)`)
};

/**
* | output |
* | --- |
* | "{team} (your team)" |
*
* @param {Overview_Chartyourteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_chartyourteam2 = /** @type {((inputs: Overview_Chartyourteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Chartyourteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_chartyourteam2(inputs)
	return en_overview_chartyourteam2(inputs)
});
export { overview_chartyourteam2 as "overview.chartYourTeam" }