/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ members: NonNullable<unknown>, awards: NonNullable<unknown>, total: NonNullable<unknown> }} Teams_Pointssum1Inputs */

const en_teams_pointssum1 = /** @type {(inputs: Teams_Pointssum1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.members} from members + ${i?.awards} in Team awards = ${i?.total}`)
};

const pt_teams_pointssum1 = /** @type {(inputs: Teams_Pointssum1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.members} dos membros + ${i?.awards} em prémios da equipa = ${i?.total}`)
};

/**
* | output |
* | --- |
* | "{members} from members + {awards} in Team awards = {total}" |
*
* @param {Teams_Pointssum1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_pointssum1 = /** @type {((inputs: Teams_Pointssum1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Pointssum1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_pointssum1(inputs)
	return en_teams_pointssum1(inputs)
});
export { teams_pointssum1 as "teams.pointsSum" }