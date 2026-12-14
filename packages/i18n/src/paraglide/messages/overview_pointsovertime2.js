/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Pointsovertime2Inputs */

const en_overview_pointsovertime2 = /** @type {(inputs: Overview_Pointsovertime2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points over time`)
};

const pt_overview_pointsovertime2 = /** @type {(inputs: Overview_Pointsovertime2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos ao longo do tempo`)
};

/**
* | output |
* | --- |
* | "Points over time" |
*
* @param {Overview_Pointsovertime2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_pointsovertime2 = /** @type {((inputs?: Overview_Pointsovertime2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Pointsovertime2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_pointsovertime2(inputs)
	return en_overview_pointsovertime2(inputs)
});
export { overview_pointsovertime2 as "overview.pointsOverTime" }