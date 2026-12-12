
package analysis;

import model.LottoDraw;
import java.util.Arrays;
import java.util.ArrayList;
import java.util.List;

public class LottoAnalyzer {

    public static AnalysisResult analyze(LottoDraw draw) {
        int evenCount = 0;
        int oddCount = 0;
        int sum = 0;


        int[] mainNums = draw.getMainNumbers();
        for (int num : mainNums) {
            sum += num;
            if (num % 2 == 0) {
                evenCount++;
            } else {
                oddCount++;
            }
        }

        int[] sorted = Arrays.copyOf(mainNums, mainNums.length);
        Arrays.sort(sorted);

        List<String> neighborPairs = new ArrayList<>();
        for (int i = 1; i < sorted.length; i++) {
            if (sorted[i] - sorted[i - 1] == 1) {
                neighborPairs.add(sorted[i - 1] + " | " + sorted[i]);
            }
        }

        double average = (double) sum / mainNums.length;
        int min = sorted[0];
        int max = sorted[sorted.length - 1];

        return new AnalysisResult(evenCount, oddCount, sum, average, min, max, neighborPairs);
    }

    public static class AnalysisResult {
        public final int even;
        public final int odd;
        public final int totalSum;
        public final double average;
        public final int rangeMin;
        public final int rangeMax;
        public final List<String> neighborPairs;

        public AnalysisResult(int even, int odd, int totalSum, double average, int rangeMin, int rangeMax, List<String> neighborPairs) {
            this.even = even;
            this.odd = odd;
            this.totalSum = totalSum;
            this.average = average;
            this.rangeMin = rangeMin;
            this.rangeMax = rangeMax;
            this.neighborPairs = neighborPairs;
        }
    }
}
