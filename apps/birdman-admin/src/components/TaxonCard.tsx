import appStyles from "../styles/appStyles";
import { Icon } from "./atomic";
import type { TaxonFamily, TaxonGenus, TaxonSpecies } from "@birdman/shared-types";
import { Square, SquareCheckBig } from "lucide-react";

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
    basis-[325px]
    border
    ${isSelected ? "border-gray-300" : "border-gray-600"}
    rounded
    ${appStyles.secondaryContent}
    cursor-pointer
    px-2
    py-2
  `;

  const iconStyles = `
    w-4
    h-4
    mt-1
  `;

  return (
    <div className={taxonCardStyles} onClick={() => taxonPressHandler(taxon)}>
      <div className="flex">
        <div className="mt-[1px]">
          {isSelected ? <SquareCheckBig className={iconStyles} /> : <Square className={iconStyles} />}
          <input type="checkbox" checked={isSelected} onChange={() => taxonPressHandler(taxon)} className="hidden" />
          
          </div>
        <div className="ml-2">
          <div className="text-gray-100">{taxon.name}</div>
          <div className="italic text-gray-400">{taxon.taxonId}</div>
        </div>
      </div>
      <div id="fake-icon" className="flex items-center">
        <Icon />
      </div>
    </div>
  );
};

export default TaxonCard;
