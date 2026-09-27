/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Endedreadonly2Inputs */

const en_lifecycle_endedreadonly2 = /** @type {(inputs: Lifecycle_Endedreadonly2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This competition has ended, so its details can no longer change.`)
};

const pt_lifecycle_endedreadonly2 = /** @type {(inputs: Lifecycle_Endedreadonly2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta competição terminou, por isso os detalhes já não podem mudar.`)
};

/**
* | output |
* | --- |
* | "This competition has ended, so its details can no longer change." |
*
* @param {Lifecycle_Endedreadonly2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_endedreadonly2 = /** @type {((inputs?: Lifecycle_Endedreadonly2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Endedreadonly2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_endedreadonly2(inputs)
	return en_lifecycle_endedreadonly2(inputs)
});
export { lifecycle_endedreadonly2 as "lifecycle.endedReadOnly" }