/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown>, day: NonNullable<unknown> }} Overview_Chartfocus1Inputs */

const en_overview_chartfocus1 = /** @type {(inputs: Overview_Chartfocus1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}, ${i?.day}`)
};

const pt_overview_chartfocus1 = /** @type {(inputs: Overview_Chartfocus1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}, ${i?.day}`)
};

/**
* | output |
* | --- |
* | "{team}, {day}" |
*
* @param {Overview_Chartfocus1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_chartfocus1 = /** @type {((inputs: Overview_Chartfocus1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Chartfocus1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_chartfocus1(inputs)
	return en_overview_chartfocus1(inputs)
});
export { overview_chartfocus1 as "overview.chartFocus" }