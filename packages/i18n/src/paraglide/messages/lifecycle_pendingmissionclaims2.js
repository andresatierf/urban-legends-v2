/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Lifecycle_Pendingmissionclaims2Inputs */

const en_lifecycle_pendingmissionclaims2 = /** @type {(inputs: Lifecycle_Pendingmissionclaims2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pending mission claim`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pending mission claims`);
	return /** @type {LocalizedString} */ ("lifecycle.pendingMissionClaims");
};

const pt_lifecycle_pendingmissionclaims2 = /** @type {(inputs: Lifecycle_Pendingmissionclaims2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pedido de missão pendente`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pedidos de missão pendentes`);
	return /** @type {LocalizedString} */ ("lifecycle.pendingMissionClaims");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending mission claim" |
* | "other" | "{count} pending mission claims" |
*
* @param {Lifecycle_Pendingmissionclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_pendingmissionclaims2 = /** @type {((inputs: Lifecycle_Pendingmissionclaims2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Pendingmissionclaims2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_pendingmissionclaims2(inputs)
	return en_lifecycle_pendingmissionclaims2(inputs)
});
export { lifecycle_pendingmissionclaims2 as "lifecycle.pendingMissionClaims" }