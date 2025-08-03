package com.handi.backend.dto.ai.drug.response;

import com.handi.backend.dto.ai.drug.DrugInfoBasic;
import lombok.Data;

import java.util.List;

@Data
public class DrugSearchByNameResponse {
    private String query;
    private List<DrugInfoBasic> results;
    private int total_found;
}
