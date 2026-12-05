/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Replaceevidencehint2Inputs */

const en_claim_replaceevidencehint2 = /** @type {(inputs: Claim_Replaceevidencehint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Images picked here replace the claim's evidence; pick none to keep it.`)
};

const pt_claim_replaceevidencehint2 = /** @type {(inputs: Claim_Replaceevidencehint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As imagens escolhidas aqui substituem as provas do pedido; não escolhas nenhuma para as manter.`)
};

/**
* | output |
* | --- |
* | "Images picked here replace the claim's evidence; pick none to keep it." |
*
* @param {Claim_Replaceevidencehint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_replaceevidencehint2 = /** @type {((inputs?: Claim_Replaceevidencehint2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Replaceevidencehint2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_replaceevidencehint2(inputs)
	return en_claim_replaceevidencehint2(inputs)
});
export { claim_replaceevidencehint2 as "claim.replaceEvidenceHint" }