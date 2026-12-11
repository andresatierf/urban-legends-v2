/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Statusreason1Inputs */

const en_lifecycle_statusreason1 = /** @type {(inputs: Lifecycle_Statusreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Each step moves the Competition on; it never goes back.`)
};

const pt_lifecycle_statusreason1 = /** @type {(inputs: Lifecycle_Statusreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cada passo faz avançar a Competição; nunca volta atrás.`)
};

/**
* | output |
* | --- |
* | "Each step moves the Competition on; it never goes back." |
*
* @param {Lifecycle_Statusreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_statusreason1 = /** @type {((inputs?: Lifecycle_Statusreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Statusreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_statusreason1(inputs)
	return en_lifecycle_statusreason1(inputs)
});
export { lifecycle_statusreason1 as "lifecycle.statusReason" }