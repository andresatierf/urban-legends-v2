/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_PointsInputs */

const en_mission_points = /** @type {(inputs: Mission_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} point`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} points`);
	return /** @type {LocalizedString} */ ("mission.points");
};

const pt_mission_points = /** @type {(inputs: Mission_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} ponto`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pontos`);
	return /** @type {LocalizedString} */ ("mission.points");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} point" |
* | "other" | "{count} points" |
*
* @param {Mission_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_points = /** @type {((inputs: Mission_PointsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_PointsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_points(inputs)
	return en_mission_points(inputs)
});
export { mission_points as "mission.points" }