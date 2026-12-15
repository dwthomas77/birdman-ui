import { Icon } from "@birdman/shared-ui";
import type { TaxonFamily, TaxonGenus, TaxonSpecies } from "@birdman/shared-types";
import { Square, SquareCheckBig } from "lucide-react";

const appStyles = {
  primaryContent: `
    bg-gray-900
    hover:bg-gray-950
  `,
  secondaryContent: `
    bg-gray-800
    hover:bg-gray-950
  `
};

export interface BirdFamilyCardProps {
  taxon: TaxonFamily | TaxonGenus | TaxonSpecies;
  isSelected: boolean;
  taxonPressHandler: (taxon: TaxonFamily | TaxonGenus | TaxonSpecies) => void;
}

const BirdFamilyCard = ({
  taxon,
  isSelected,
  taxonPressHandler,
}: BirdFamilyCardProps) => {
  const birdFamilyCardStyles = `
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
    <div className={birdFamilyCardStyles} onClick={() => taxonPressHandler(taxon)}>
      <div className="flex">
        <div className="mt-[1px]">
          {isSelected ? <SquareCheckBig className={iconStyles} /> : <Square className={iconStyles} />}
          <input type="checkbox" checked={isSelected} onChange={() => taxonPressHandler(taxon)} className="hidden" />
          
          </div>
        <div className="ml-2 flex">
          <div className="text-gray-100">{taxon.name}</div>
          <div className="italic text-gray-400">{taxon.taxonId}</div>
        </div>
      </div>
      <div id="fake-icon" className="flex items-center">
        <Icon width={"25px"} height={"25px"} />
      </div>
    </div>
  );
};

export default BirdFamilyCard;
