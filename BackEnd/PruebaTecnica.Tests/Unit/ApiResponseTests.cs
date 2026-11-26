using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Tests.Unit;

/// <summary>
/// Pruebas unitarias para los records de modelos compartidos.
/// </summary>
public sealed class ApiResponseTests
{
    [Fact]
    public void Ok_SetsSuccessTrue()
    {
        var response = ApiResponse<string>.Ok("dato");

        Assert.True(response.Success);
        Assert.Equal("dato", response.Data);
    }

    [Fact]
    public void Fail_SetsSuccessFalse()
    {
        var response = ApiResponse<string>.Fail("error");

        Assert.False(response.Success);
        Assert.Null(response.Data);
        Assert.Equal("error", response.Message);
    }

    [Fact]
    public void PagedResult_From_CalculatesTotalPages()
    {
        var items = Enumerable.Range(1, 25).ToList();

        var result = PagedResult<int>.From(items, page: 1, pageSize: 10);

        Assert.Equal(3, result.TotalPages);
        Assert.Equal(10, result.Items.Count);
        Assert.Equal(25, result.TotalCount);
    }

    [Fact]
    public void PagedResult_From_SecondPage()
    {
        var items = Enumerable.Range(1, 25).ToList();

        var result = PagedResult<int>.From(items, page: 2, pageSize: 10);

        Assert.Equal(10, result.Items.Count);
        Assert.Equal(11, result.Items[0]);
    }
}
