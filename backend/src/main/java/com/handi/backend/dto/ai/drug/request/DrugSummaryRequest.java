package com.handi.backend.dto.ai.drug.request;

import com.handi.backend.dto.ai.drug.DrugInfoSimple;
import lombok.Data;

import java.util.List;

@Data
public class DrugSummaryRequest {
    private int id;
    private List<DrugInfoSimple> drug_summary;
}
