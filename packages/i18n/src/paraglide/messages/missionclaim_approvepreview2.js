/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Missionclaim_Approvepreview2Inputs */

const en_missionclaim_approvepreview2 = /** @type {(inputs: Missionclaim_Approvepreview2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	const countText = registry.number("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${countText} point.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${countText} points.`);
	return /** @type {LocalizedString} */ ("missionClaim.approvePreview");
};

const pt_missionclaim_approvepreview2 = /** @type {(inputs: Missionclaim_Approvepreview2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	const countText = registry.number("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`Aprovar atribui ${countText} ponto.`);
	return /** @type {LocalizedString} */ (`Aprovar atribui ${countText} pontos.`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {countText} point." |
* | "other" | "Approving awards {countText} points." |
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