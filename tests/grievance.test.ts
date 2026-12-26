import {test} from "node:test";
import assert from "node:assert/strict";
import {buildGrievanceDrafts,platformShareUrl} from "../src/lib/grievance-draft";
test("drafts include location and only valid official handles",()=>{const d=buildGrievanceDrafts({category:"Water supply",district:"Birbhum",locality:"Rampurhat",details:"Water supply has been disrupted for several days.",officialHandles:"@valid_handle @bad-handle @another1",language:"en"});assert.match(d.x,/Rampurhat, Birbhum/);assert.match(d.x,/@valid_handle/);assert.doesNotMatch(d.x,/@bad-handle/);assert.match(d.facebook,/#PublicGrievance/);});
test("Bengali drafts are generated in Bengali",()=>{const d=buildGrievanceDrafts({category:"পানীয় জল",district:"বীরভূম",locality:"রামপুরহাট",details:"কয়েক দিন ধরে পানীয় জল সরবরাহ বন্ধ রয়েছে।",officialHandles:"",language:"bn"});assert.match(d.x,/সংশ্লিষ্ট কর্তৃপক্ষ/);});
test("Instagram is never represented as a direct-publish URL",()=>{assert.match(platformShareUrl("x","hello")!,/twitter.com\\/intent/);assert.match(platformShareUrl("facebook","hello")!,/facebook.com\\/sharer/);assert.equal(platformShareUrl("instagram","hello"),null);});
