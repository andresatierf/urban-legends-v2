/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Configuration_Rowactions1Inputs */

const en_configuration_rowactions1 = /** @type {(inputs: Configuration_Rowactions1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Actions for ${i?.name}`)
};

const pt_configuration_rowactions1 = /** @type {(inputs: Configuration_Rowactions1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ações para ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Actions for {name}" |
*
* @param {Configuration_Rowactions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_rowactions1 = /** @type {((inputs: Configuration_Rowactions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Rowactions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_rowactions1(inputs)
	return en_configuration_rowactions1(inputs)
});
export { configuration_rowactions1 as "configuration.rowActions" }