/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_Pendingclaims1Inputs */

const en_mission_pendingclaims1 = /** @type {(inputs: Mission_Pendingclaims1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pending claim`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pending claims`);
	return /** @type {LocalizedString} */ ("mission.pendingClaims");
};

const pt_mission_pendingclaims1 = /** @type {(inputs: Mission_Pendingclaims1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pedido pendente`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pedidos pendentes`);
	return /** @type {LocalizedString} */ ("mission.pendingClaims");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending claim" |
* | "other" | "{count} pending claims" |
*
* @param {Mission_Pendingclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_pendingclaims1 = /** @type {((inputs: Mission_Pendingclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Pendingclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_pendingclaims1(inputs)
	return en_mission_pendingclaims1(inputs)
});
export { mission_pendingclaims1 as "mission.pendingClaims" }