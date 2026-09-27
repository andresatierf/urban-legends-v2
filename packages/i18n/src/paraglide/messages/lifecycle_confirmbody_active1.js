/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Confirmbody_Active1Inputs */

const en_lifecycle_confirmbody_active1 = /** @type {(inputs: Lifecycle_Confirmbody_Active1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration closes: pending join requests and invites are cancelled, and every Team member hears the competition has started. This can't be undone.`)
};

const pt_lifecycle_confirmbody_active1 = /** @type {(inputs: Lifecycle_Confirmbody_Active1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As inscrições fecham: os pedidos de adesão e convites pendentes são cancelados, e cada membro de Equipa é avisado de que a competição começou. Não é possível desfazer.`)
};

/**
* | output |
* | --- |
* | "Registration closes: pending join requests and invites are cancelled, and every Team member hears the competition has started. This can't be undone." |
*
* @param {Lifecycle_Confirmbody_Active1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirmbody_active1 = /** @type {((inputs?: Lifecycle_Confirmbody_Active1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Confirmbody_Active1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirmbody_active1(inputs)
	return en_lifecycle_confirmbody_active1(inputs)
});
export { lifecycle_confirmbody_active1 as "lifecycle.confirmBody.active" }