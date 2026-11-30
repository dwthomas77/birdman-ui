import appStyles from "../styles/appStyles";
import { Icon } from "./atomic";
import type { TaxonFamily, TaxonGenus, TaxonSpecies } from "@birdman/shared-types";

const TaxonCard = ({
  taxon,
  isSelected,
  taxonPressHandler,
}: {
  taxon: TaxonFamily | TaxonGenus | TaxonSpecies;
  isSelected: boolean;
  taxonPressHandler: (taxon: TaxonFamily | TaxonGenus | TaxonSpecies) => void;
}) => {
  const taxonCardStyles = `
    flex
    justify-between
    basis-[350px]
    border
    border-gray-600
    rounded
    ${appStyles.secondaryContent}
    cursor-pointer
    px-2
    py-2
  `;

  return (
    <div className={taxonCardStyles} onClick={() => taxonPressHandler(taxon)}>
      <div className="flex">
        <div className="mt-[1px]"><input type="checkbox" checked={isSelected} onChange={() => taxonPressHandler(taxon)} /></div>
        <div className="ml-2">
          <div>{taxon.name}</div>
          <div className="italic">{taxon.taxonId}</div>
        </div>
      </div>
      <div id="fake-icon" className="flex items-center">
        <Icon />
      </div>
    </div>
  );
};

export default TaxonCard;
