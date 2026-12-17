import test from "node:test";
import assert from "node:assert/strict";
import { refundResult } from "../src/lib/sandbox-refunds";
import { csvCell } from "../src/lib/chamber";
test("Grant refund only for exact order, full amount and successful provider result", () => {
  const value = {
    order_id: "a-b",
    refund_id: "rab",
    refund_amount: "799.00",
    refund_status: "SUCCESS",
  };
  assert.equal(refundResult("a-b", 799, value), "REFUNDED");
  for (const mismatch of [
    { refund_amount: 99 },
    { refund_id: "another" },
    { order_id: "another" },
  ])
    assert.throws(() => refundResult("a-b", 799, { ...value, ...mismatch }));
  assert.equal(
    refundResult("a-b", 799, { ...value, refund_status: "PENDING" }),
    "REFUND_PENDING",
  );
  assert.equal(
    refundResult("a-b", 799, { ...value, refund_status: "FAILED" }),
    "PAID",
  );
});
test("Case export quotes fields and neutralises spreadsheet formulas", () => {
  assert.equal(csvCell(" =1+1"), '"\' =1+1"');
  assert.equal(csvCell('A"B'), '"A""B"');
});
