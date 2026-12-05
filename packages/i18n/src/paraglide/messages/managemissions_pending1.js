/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Managemissions_Pending1Inputs */

const en_managemissions_pending1 = /** @type {(inputs: Managemissions_Pending1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pending claim`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pending claims`);
	return /** @type {LocalizedString} */ ("manageMissions.pending");
};

const pt_managemissions_pending1 = /** @type {(inputs: Managemissions_Pending1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pedido pendente`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pedidos pendentes`);
	return /** @type {LocalizedString} */ ("manageMissions.pending");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending claim" |
* | "other" | "{count} pending claims" |
*
* @param {Managemissions_Pending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_pending1 = /** @type {((inputs: Managemissions_Pending1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Pending1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_pending1(inputs)
	return en_managemissions_pending1(inputs)
});
export { managemissions_pending1 as "manageMissions.pending" }