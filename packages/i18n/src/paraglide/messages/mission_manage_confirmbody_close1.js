/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_Manage_Confirmbody_Close1Inputs */

const en_mission_manage_confirmbody_close1 = /** @type {(inputs: Mission_Manage_Confirmbody_Close1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Teams can no longer claim it. ${i?.count} claim is still pending review.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Teams can no longer claim it. ${i?.count} claims are still pending review.`);
	return /** @type {LocalizedString} */ ("mission.manage.confirmBody.close");
};

const pt_mission_manage_confirmbody_close1 = /** @type {(inputs: Mission_Manage_Confirmbody_Close1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. ${i?.count} pedido ainda aguarda revisão.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`As Equipas deixam de a poder reivindicar. ${i?.count} pedidos ainda aguardam revisão.`);
	return /** @type {LocalizedString} */ ("mission.manage.confirmBody.close");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Teams can no longer claim it. {count} claim is still pending review." |
* | "other" | "Teams can no longer claim it. {count} claims are still pending review." |
*
* @param {Mission_Manage_Confirmbody_Close1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_confirmbody_close1 = /** @type {((inputs: Mission_Manage_Confirmbody_Close1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Confirmbody_Close1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_confirmbody_close1(inputs)
	return en_mission_manage_confirmbody_close1(inputs)
});
export { mission_manage_confirmbody_close1 as "mission.manage.confirmBody.close" }