/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Noinvites1Inputs */

const en_teams_noinvites1 = /** @type {(inputs: Teams_Noinvites1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No invites are waiting for an answer.`)
};

const pt_teams_noinvites1 = /** @type {(inputs: Teams_Noinvites1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum convite está à espera de resposta.`)
};

/**
* | output |
* | --- |
* | "No invites are waiting for an answer." |
*
* @param {Teams_Noinvites1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_noinvites1 = /** @type {((inputs?: Teams_Noinvites1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Noinvites1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_noinvites1(inputs)
	return en_teams_noinvites1(inputs)
});
export { teams_noinvites1 as "teams.noInvites" }