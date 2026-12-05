/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Missionclaim_Approvepreview2Inputs */

const en_missionclaim_approvepreview2 = /** @type {(inputs: Missionclaim_Approvepreview2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} point.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} points.`);
	return /** @type {LocalizedString} */ ("missionClaim.approvePreview");
};

const pt_missionclaim_approvepreview2 = /** @type {(inputs: Missionclaim_Approvepreview2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} ponto.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} pontos.`);
	return /** @type {LocalizedString} */ ("missionClaim.approvePreview");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {count} point." |
* | "other" | "Approving awards {count} points." |
*
* @param {Missionclaim_Approvepreview2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_approvepreview2 = /** @type {((inputs: Missionclaim_Approvepreview2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Approvepreview2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_approvepreview2(inputs)
	return en_missionclaim_approvepreview2(inputs)
});
export { missionclaim_approvepreview2 as "missionClaim.approvePreview" }