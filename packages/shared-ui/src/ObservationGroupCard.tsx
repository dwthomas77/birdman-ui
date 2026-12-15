import Icon from "./Icon";
import type { ObservationGroupSummary } from "@birdman/shared-types";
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

export interface ObservationGroupCardProps {
  observationGroup: ObservationGroupSummary;
  isSelected: boolean;
  observationGroupPressHandler: (observationGroup: ObservationGroupSummary) => void;
}

const ObservationGroupCard = ({
  observationGroup,
  isSelected,
  observationGroupPressHandler,
}: ObservationGroupCardProps) => {
  const observationGroupCardStyles = `
    flex
    justify-between
    basis-[225px]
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
    <div className={observationGroupCardStyles} onClick={() => observationGroupPressHandler(observationGroup)}>
      <div className="flex">
        <div className="mt-[1px]">
          {isSelected ? <SquareCheckBig className={iconStyles} /> : <Square className={iconStyles} />}
          <input type="checkbox" checked={isSelected} onChange={() => observationGroupPressHandler(observationGroup)} className="hidden" />
          
          </div>
        <div className="ml-2">
          <div className="text-gray-100">{observationGroup.name}</div>
        </div>
      </div>
      <div id="fake-icon" className="flex items-center">
        <Icon width="25px" height="25px" />
      </div>
    </div>
  );
};

export default ObservationGroupCard;
