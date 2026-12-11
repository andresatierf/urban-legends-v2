/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Rejectionreason1Inputs */

const en_detail_rejectionreason1 = /** @type {(inputs: Detail_Rejectionreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejection reason`)
};

const pt_detail_rejectionreason1 = /** @type {(inputs: Detail_Rejectionreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Motivo da rejeição`)
};

/**
* | output |
* | --- |
* | "Rejection reason" |
*
* @param {Detail_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_rejectionreason1 = /** @type {((inputs?: Detail_Rejectionreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Rejectionreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_rejectionreason1(inputs)
	return en_detail_rejectionreason1(inputs)
});
export { detail_rejectionreason1 as "detail.rejectionReason" }