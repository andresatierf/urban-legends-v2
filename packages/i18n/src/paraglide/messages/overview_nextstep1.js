/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nextstep1Inputs */

const en_overview_nextstep1 = /** @type {(inputs: Overview_Nextstep1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Next step`)
};

const pt_overview_nextstep1 = /** @type {(inputs: Overview_Nextstep1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Próximo passo`)
};

/**
* | output |
* | --- |
* | "Next step" |
*
* @param {Overview_Nextstep1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nextstep1 = /** @type {((inputs?: Overview_Nextstep1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nextstep1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nextstep1(inputs)
	return en_overview_nextstep1(inputs)
});
export { overview_nextstep1 as "overview.nextStep" }