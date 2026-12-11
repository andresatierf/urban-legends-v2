/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Detail_Historyclaimed1Inputs */

const en_detail_historyclaimed1 = /** @type {(inputs: Detail_Historyclaimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claimed`)
};

const pt_detail_historyclaimed1 = /** @type {(inputs: Detail_Historyclaimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido feito`)
};

/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Detail_Historyclaimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const detail_historyclaimed1 = /** @type {((inputs?: Detail_Historyclaimed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_Historyclaimed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_historyclaimed1(inputs)
	return en_detail_historyclaimed1(inputs)
});
export { detail_historyclaimed1 as "detail.historyClaimed" }