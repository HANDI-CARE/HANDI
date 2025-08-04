package com.handi.backend.dto.ai.drug.response;

import com.handi.backend.dto.ai.drug.DrugInfoBasic;
import com.handi.backend.dto.ai.drug.DrugInfoSimple;
import lombok.Data;

import java.util.List;

@Data
public class DrugDetectByImageResponse {
    private List<DrugInfoBasic> drug_candidates;
    private List<DrugInfoSimple> drug_summary;
}
