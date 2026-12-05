/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Managemissions_Confirmbody_Close2Inputs */

const en_managemissions_confirmbody_close2 = /** @type {(inputs: Managemissions_Confirmbody_Close2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Teams can no longer claim it. ${i?.count} claim is still pending review.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Teams can no longer claim it. ${i?.count} claims are still pending review.`);
	return /** @type {LocalizedString} */ ("manageMissions.confirmBody.close");
};

const pt_managemissions_confirmbody_close2 = /** @type {(inputs: Managemissions_Confirmbody_Close2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. ${i?.count} pedido ainda aguarda revisão.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. ${i?.count} pedidos ainda aguardam revisão.`);
	return /** @type {LocalizedString} */ ("manageMissions.confirmBody.close");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Teams can no longer claim it. {count} claim is still pending review." |
* | "other" | "Teams can no longer claim it. {count} claims are still pending review." |
*
* @param {Managemissions_Confirmbody_Close2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmbody_close2 = /** @type {((inputs: Managemissions_Confirmbody_Close2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmbody_Close2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmbody_close2(inputs)
	return en_managemissions_confirmbody_close2(inputs)
});
export { managemissions_confirmbody_close2 as "manageMissions.confirmBody.close" }