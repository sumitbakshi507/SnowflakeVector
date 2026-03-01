using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using SnowflakeVector.Core.Options;
using SnowflakeVector.Core.Services;
using SnowflakeVector.Infrastructure;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddSnowflakeVectorInfrastructure(builder.Configuration);
builder.Services.AddSingleton<IRagApplicationService, RagApplicationService>();

using var host = builder.Build();

var ragService = host.Services.GetRequiredService<IRagApplicationService>();
var snowflakeOptions = host.Services.GetRequiredService<IOptions<SnowflakeOptions>>().Value;
var defaultTable = string.IsNullOrWhiteSpace(snowflakeOptions.DefaultTableName)
    ? "LLM_PDF_EXAMPLE"
    : snowflakeOptions.DefaultTableName;

if (args.Length >= 2 && args[0].Equals("--ingest", StringComparison.OrdinalIgnoreCase))
{
	var filePath = args[1];
	var table = args.Length >= 3 ? args[2] : defaultTable;
	await ragService.IngestAsync(filePath, table);
	Console.WriteLine($"Ingestion completed for '{filePath}' into '{table}'.");
	return;
}

if (args.Length >= 2 && args[0].Equals("--ask", StringComparison.OrdinalIgnoreCase))
{
	var question = args[1];
	var table = args.Length >= 3 ? args[2] : defaultTable;
	var answer = await ragService.AnswerAsync(question, table);
	Console.WriteLine(answer.Answer);
	return;
}

Console.WriteLine("Usage:");
Console.WriteLine("  dotnet run --project SnowflakeVector.App -- --ingest <filePath> [tableName]");
Console.WriteLine("  dotnet run --project SnowflakeVector.App -- --ask <question> [tableName]");
