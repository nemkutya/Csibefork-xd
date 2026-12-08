import React, { memo } from 'react';
import Card from './Card';

const Grid = memo(function Grid({
  cards,
  categories,
  points,
  selectedCard,
  highlightCard,
  onCardClick,
  onCardDoubleClick,
  onCardRightClick,
}) {
  const getCard = (row, col) => cards.find((card) => card.row === row && card.col === col);
  const click = onCardClick || (() => {});
  const dblClick = onCardDoubleClick || (() => {});
  const rightClick = onCardRightClick || (() => {});

  const maxTiles = Math.max(
    ...categories.map((category) => {
      const tiles = Number(category.tiles);
      return Number.isFinite(tiles) && tiles > 0 ? tiles : points.length;
    }),
    1
  );

  const cells = [];

  for (let colIdx = 0; colIdx < categories.length; colIdx += 1) {
    const category = categories[colIdx];
    const columnTiles = Number(category.tiles) > 0 ? Number(category.tiles) : points.length;

    for (let rowIdx = 0; rowIdx < maxTiles; rowIdx += 1) {
      const cellStyle = {
        gridColumn: colIdx + 1,
        gridRow: rowIdx + 1,
      };
      const key = `${rowIdx}-${colIdx}`;

      if (rowIdx >= columnTiles) {
        cells.push(
          <div
            key={key}
            className="card-placeholder"
            style={cellStyle}
            aria-hidden="true"
          />
        );
        continue;
      }

      const card = getCard(rowIdx, colIdx);

      if (!card) {
        cells.push(
          <div
            key={key}
            className="card-placeholder"
            style={cellStyle}
            aria-hidden="true"
          />
        );
        continue;
      }

      const isSelected = selectedCard?.row === rowIdx && selectedCard?.col === colIdx;
      const isHighlighted = highlightCard?.row === rowIdx && highlightCard?.col === colIdx;

      cells.push(
        <Card
          key={key}
          card={card}
          category={category}
          isSelected={isSelected}
          isHighlighted={isHighlighted}
          style={cellStyle}
          onClick={() => click(card)}
          onDoubleClick={() => dblClick(card)}
          onContextMenu={(event) => {
            event.preventDefault();
            rightClick(card);
          }}
        />
      );
    }
  }

  return (
    <div
      className="grid"
      role="grid"
      aria-label={`${categories.length}×${maxTiles} game board`}
      style={{ '--grid-cols': categories.length, '--grid-rows': maxTiles }}
    >
      {cells}
    </div>
  );
});

export default Grid;
